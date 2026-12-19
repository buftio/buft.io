import { ivory } from '../../three/clay/finishes'
import { useVisibleMotion } from '../../kit/use-visible-motion'
import { memo, useId, useRef } from 'react'

import './eyepiece.css'

export const Eyepiece = memo(function Eyepiece({
  active,
}: {
  active: boolean
}) {
  const id = useId()
  const lens = useRef<HTMLDivElement>(null)
  useVisibleMotion(lens, active)
  const enamel = `url(#${id}-enamel)`
  const brass = `url(#${id}-brass)`
  const barrel = `url(#${id}-barrel)`
  const screw = `#${id}-screw`

  return (
    <div ref={lens} className="e-lens" aria-hidden="true">
      <svg viewBox="-540 -540 1080 1080" fill="none" focusable="false">
        <defs>
          <clipPath id={`${id}-grip`}>
            <rect x="-79" y="-633" width="158" height="45" rx="4" />
          </clipPath>
          <linearGradient id={`${id}-enamel`} x2=".84" y2="1">
            <stop stopColor="#8cccc0" />
            <stop offset=".22" stopColor="#4b8e89" />
            <stop offset=".56" stopColor="#2a535c" />
            <stop offset="1" stopColor="#253042" />
          </linearGradient>
          <linearGradient id={`${id}-brass`} x2=".55" y2="1">
            <stop stopColor={ivory} />
            <stop offset=".33" stopColor="#e5a65d" />
            <stop offset=".7" stopColor="#95514a" />
            <stop offset="1" stopColor="#ffcf84" />
          </linearGradient>
          <linearGradient id={`${id}-barrel`}>
            <stop stopColor="#673749" />
            <stop offset=".12" stopColor="#cc7752" />
            <stop offset=".32" stopColor="#ffdf98" />
            <stop offset=".54" stopColor="#f5b663" />
            <stop offset=".87" stopColor="#b26846" />
            <stop offset="1" stopColor="#603041" />
          </linearGradient>
          <radialGradient id={`${id}-bevel`}>
            <stop offset=".83" stopColor="#89d7f5" stopOpacity="0" />
            <stop offset=".943" stopColor="#468cbd" stopOpacity=".1" />
            <stop offset=".978" stopColor="#fff7e4" stopOpacity=".27" />
            <stop offset=".989" stopColor="#ffb595" stopOpacity=".14" />
            <stop offset="1" stopColor="#221434" stopOpacity=".58" />
          </radialGradient>
          <radialGradient id={`${id}-spec`}>
            <stop stopColor="#fffefa" />
            <stop offset=".075" stopColor="#fffddc" stopOpacity=".91" />
            <stop offset=".32" stopColor="#7cffeb" stopOpacity=".32" />
            <stop offset="1" stopColor="#67fced" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="#ff9622" />
            <stop offset=".45" stopColor="#ff8a21" stopOpacity=".49" />
            <stop offset="1" stopColor="#ff7b30" stopOpacity="0" />
          </radialGradient>
          <g id={`${id}-screw`}>
            <circle
              r="16"
              fill="#221b30"
              stroke="#a3d7c3"
              strokeOpacity=".4"
              strokeWidth="2"
            />
            <circle r="12" fill={brass} />
            <path
              d="M-9 0h18"
              stroke="#582e38"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </defs>

        <g transform="rotate(-45)">
          <rect
            x="-61"
            y="-599"
            width="122"
            height="106"
            rx="25"
            fill="#19172c"
          />
          <rect
            x="-55"
            y="-588"
            width="110"
            height="68"
            rx="14"
            fill={barrel}
          />
          <rect
            x="-91"
            y="-646"
            width="182"
            height="76"
            rx="20"
            fill="#301e31"
          />
          <rect
            x="-86"
            y="-644"
            width="172"
            height="66"
            rx="17"
            fill={barrel}
          />
          <g clipPath={`url(#${id}-grip)`}>
            <g className="e-focus-grip">
              <path
                d="M-123-611H112"
                stroke="#512537"
                strokeOpacity=".62"
                strokeWidth="45"
                strokeDasharray="4 7"
              />
              <path
                d="M-22-625v29"
                stroke={ivory}
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
          </g>
          <path
            d="M-49-639h34m11 0h7"
            stroke={ivory}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect
            x="-104"
            y="-559"
            width="208"
            height="65"
            rx="27"
            fill="#211e32"
          />
          <rect
            x="-99"
            y="-555"
            width="198"
            height="60"
            rx="24"
            fill={enamel}
          />
        </g>

        <g transform="rotate(135)">
          <rect
            x="-99"
            y="-602"
            width="198"
            height="108"
            rx="44"
            fill="#1c142a"
          />
          <rect
            x="-95"
            y="-588"
            width="190"
            height="95"
            rx="36"
            fill={enamel}
          />
          <use href={screw} transform="translate(-63 -556) rotate(27)" />
          <use href={screw} transform="translate(63 -556) rotate(-16)" />
        </g>

        <circle cy="10" r="519" stroke="#191629" strokeWidth="52" />
        <circle r="510" stroke="#211b30" strokeWidth="60" />
        <circle r="518" stroke={enamel} strokeWidth="43" />
        <circle r="536" stroke="#beedda" strokeOpacity=".5" strokeWidth="3" />
        <circle r="531" stroke="#183046" strokeOpacity=".58" strokeWidth="3" />
        <circle r="513" stroke="#173346" strokeWidth="30" />
        <g className="e-focus-dial">
          <circle
            r="514"
            pathLength="1200"
            stroke="#b3ece1"
            strokeWidth="11"
            strokeDasharray="1.5 8.5"
            strokeOpacity=".76"
          />
          <circle
            r="514"
            pathLength="1200"
            stroke="#ffe6ab"
            strokeWidth="23"
            strokeDasharray="3 47"
            strokeDashoffset=".75"
          />
        </g>
        <circle r="484" fill={`url(#${id}-bevel)`} />
        <circle r="497" stroke="#0c111d" strokeWidth="13" />
        <circle r="495" stroke={brass} strokeWidth="10" />
        <circle
          r="491"
          stroke="#fee6ac"
          strokeWidth="1.8"
          strokeOpacity=".71"
        />
        <path
          d="M-468-13A468 468 0 0 1-256-392M-240-401l26-14"
          stroke="#e4ffff"
          strokeWidth="5"
          strokeLinecap="round"
          strokeOpacity=".66"
        />
        <path
          d="M-461-5A461 461 0 0 1-369-276"
          stroke="#c6ffff"
          strokeWidth="2"
          strokeOpacity=".79"
        />
        <path
          d="M469 31A470 470 0 0 1 314 350M258 393A470 470 0 0 1 165 440"
          stroke="#ffcca9"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity=".64"
        />
        <circle r="481" stroke="#f7d4be" strokeWidth="2" />
        <path
          d="M-349-351a495 495 0 0 1 83-67m18-11 14-7"
          stroke="#fff8da"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <g className="e-spec" transform="translate(-267 -417) rotate(-34)">
          <circle r="95" fill={`url(#${id}-spec)`} />
          <ellipse rx="167" ry="9" fill={`url(#${id}-spec)`} />
          <ellipse rx="4" ry="51" fill={`url(#${id}-spec)`} />
        </g>
        <use href={screw} transform="translate(366 -366) rotate(-25)" />
        <use href={screw} transform="translate(-366 366) rotate(60)" />
        <path
          d="M-23-538q0-8 8-8h30q8 0 8 8v12L0-503l-23-23Z"
          fill="#f08255"
          stroke="#45253a"
          strokeWidth="4"
        />
        <path
          d="M-11-540h22M0-532v16"
          stroke="#fff0bb"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <g transform="translate(392 392)">
          <circle r="38" fill="#211829" stroke={brass} strokeWidth="5" />
          <ellipse rx="160" ry="13" fill={`url(#${id}-halo)`} opacity=".58" />
          <circle className="e-pilot-halo" r="92" fill={`url(#${id}-halo)`} />
          <circle r="24" fill="#ffb23b" stroke="#99412a" strokeWidth="3" />
          <circle className="e-pilot" cy="-2" r="18" fill="#ffe18c" />
          <ellipse cx="-6" cy="-9" rx="8" ry="6" fill="#fffbe3" />
        </g>
      </svg>
    </div>
  )
})
