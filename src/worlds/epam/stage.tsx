import { memo, useId } from 'react'

export const Stage = memo(function Stage() {
  const id = useId()
  const lacquer = `url(#${id}-lacquer)`
  const brass = `url(#${id}-brass)`
  const glass = `url(#${id}-glass)`
  const rim = `url(#${id}-rim)`

  return (
    <div aria-hidden="true" className="e-bench">
      <svg viewBox="-500 -500 1000 1000" focusable="false" fill="none">
        <defs>
          <linearGradient id={`${id}-lacquer`} x2="0" y2="1">
            <stop stopColor="#326275" />
            <stop offset=".035" stopColor="#142d3a" />
            <stop offset=".17" stopColor="#1c3545" />
            <stop offset=".79" stopColor="#161527" />
            <stop offset=".98" stopColor="#31243c" />
            <stop offset="1" stopColor="#5f4553" />
          </linearGradient>
          <linearGradient id={`${id}-brass`} x2=".15" y2="1">
            <stop stopColor="#8c6a59" />
            <stop offset=".16" stopColor="#ffe5b1" />
            <stop offset=".24" stopColor="#b08255" />
            <stop offset=".42" stopColor="#885049" />
            <stop offset=".72" stopColor="#563144" />
            <stop offset="1" stopColor="#b47854" />
          </linearGradient>
          <linearGradient id={`${id}-glass`} x2=".22" y2="1">
            <stop stopColor="#c4f9f3" stopOpacity=".44" />
            <stop offset=".05" stopColor="#7bdce0" stopOpacity=".22" />
            <stop offset=".37" stopColor="#5ad6f4" stopOpacity=".08" />
            <stop offset=".88" stopColor="#d790be" stopOpacity=".19" />
            <stop offset="1" stopColor="#ffa88f" stopOpacity=".23" />
          </linearGradient>
          <linearGradient id={`${id}-rim`}>
            <stop stopColor="#ffb479" />
            <stop offset=".22" stopColor="#9c6265" />
            <stop offset=".75" stopColor="#384663" />
            <stop offset=".91" stopColor="#b8fff6" />
            <stop offset="1" stopColor="#4b8b8d" />
          </linearGradient>
          <g id={`${id}-clip`}>
            <rect
              x="-53"
              y="-15"
              width="106"
              height="129"
              rx="17"
              fill="#0d1126"
            />
            <rect
              x="-46"
              y="-17"
              width="92"
              height="117"
              rx="13"
              fill={lacquer}
              stroke="#648488"
              strokeWidth="2"
            />
            <path d="M-66-4h132v20H-66z" fill={brass} />
            <circle cy="59" r="24" fill="#070e22" />
            <circle cy="58" r="19" fill={brass} />
            <path
              d="M-11 51l22 14"
              strokeWidth="6"
              strokeLinecap="round"
              stroke="#442c32"
            />
          </g>
        </defs>
        <g transform="rotate(-32)">
          <rect
            x="-1230"
            y="-198"
            width="2460"
            height="428"
            rx="27"
            fill="#130f22"
          />
          <rect
            x="-1230"
            y="-212"
            width="2460"
            height="418"
            rx="25"
            fill={lacquer}
            stroke="#26475a"
            strokeWidth="5"
          />
          <path
            d="M-1230-207h2460M-1230 200h2460"
            stroke={rim}
            strokeWidth="3"
          />
          <path
            d="M-1230-182h2460"
            stroke="#aeb9b1"
            strokeOpacity=".5"
            strokeWidth="18"
            strokeDasharray="2 11"
          />
          <path
            d="M-1230-177h2460"
            stroke="#dfb983"
            strokeWidth="28"
            strokeDasharray="3 62"
          />
          <path d="M-1230 184h2460" stroke="#9e684f" strokeWidth="7" />
          <path d="M-1230 168h2460" stroke="#0c1128" strokeWidth="5" />
          <rect
            x="-795"
            y="-143"
            width="1590"
            height="290"
            rx="9"
            stroke="#110f22"
            strokeWidth="12"
          />
          <rect
            x="-795"
            y="-150"
            width="1590"
            height="290"
            rx="9"
            fill={glass}
            stroke={rim}
            strokeWidth="5"
          />
          <path
            d="M-756 137l95-284h53l-95 284zm74 0 95-284h13l-95 284zM539 137l95-284h107l-95 284z"
            fill="#b9e5f8"
            opacity=".116"
          />
          <path
            d="M592-145h115m-105 8h40m-1415 274h142"
            stroke="#f1ffff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".7"
          />
          <use href={`#${id}-clip`} transform="translate(614 116)" />
          <use
            href={`#${id}-clip`}
            transform="translate(-614 -116) rotate(180)"
          />
          <g className="e-slide-label" transform="translate(736 -5) rotate(90)">
            <rect
              x="-120"
              y="-36"
              width="240"
              height="72"
              rx="5"
              fill="#071829"
              stroke="#7aadac"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              y="10"
              fill="#aee9da"
              letterSpacing="3"
              fontFamily="DM Mono, monospace"
              fontSize="30"
            >
              TUMOR_091
            </text>
          </g>
        </g>
        <circle
          cy="20"
          r="561"
          fill="#0c1227"
          stroke="#30283d"
          strokeWidth="8"
        />
        <circle r="557" fill={lacquer} stroke={rim} strokeWidth="7" />
        <circle r="548" stroke="#0a1826" strokeWidth="13" />
        <circle r="549" stroke={brass} strokeWidth="9" strokeDasharray="2 6" />
      </svg>
    </div>
  )
})
