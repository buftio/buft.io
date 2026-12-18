import { useId } from 'react'

function Apprentice() {
  const id = useId()
  return (
    <g transform="translate(28 91)">
      <defs>
        <radialGradient id={id} cx=".32" cy=".23" r=".78">
          <stop stopColor="#dab3ff" />
          <stop offset=".34" stopColor="#9d6fed" />
          <stop offset=".78" stopColor="#5a31a6" />
          <stop offset="1" stopColor="#2d1b57" />
        </radialGradient>
      </defs>
      <ellipse cx="-2" cy="22" rx="24" ry="5" fill="#180c29" opacity=".7" />
      {[-1, 1].map((side) => (
        <ellipse
          key={side}
          className="e-weaver-boot"
          cx={side * 10}
          cy="20"
          rx="7.2"
          ry="4.7"
          fill="#30204c"
          stroke="#190e2f"
          strokeWidth="1.6"
        />
      ))}
      <g className="e-apprentice">
        <path d="M10 6Q28 -4 25-13" stroke="#391d63" strokeWidth="8" />
        <circle cx="25" cy="-13" r="4.4" fill="#ffcf74" />
        <path
          d="M-8 10Q-26 6 -30 17Q-24 13 -11 21"
          fill="#d12673"
          stroke="#6b194b"
          strokeWidth="2"
        />
        <circle
          r="20.5"
          fill={`url(#${id})`}
          stroke="#361854"
          strokeWidth="1.7"
        />
        <path
          d="M-14-16 Q-6-21 2-19L-10-30Z"
          fill="#ffc23c"
          stroke="#94324e"
          strokeWidth="1.5"
        />
        <path d="M-12-19 -10-27" stroke="#fff4aa" strokeWidth="2.2" />
        <circle
          cx="-10"
          cy="-30"
          r="3.5"
          fill="#96ffdc"
          stroke="#2e796e"
          strokeWidth=".7"
        />
        <g className="e-weaver-eyes">
          {[-3, 11].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <ellipse rx="7.2" ry="8.2" fill="#fffcf0" />
              <circle cx="1.6" cy="-.8" r="4.7" fill="#150d32" />
              <circle cx="2.8" cy="-2.8" r="1.7" fill="#ffffff" />
            </g>
          ))}
        </g>
        <path d="M5 9Q8 12 11 8" stroke="#2e103d" strokeWidth="1.8" />
        <path d="M-17 10Q-6 18 13 14" stroke="#881249" strokeWidth="7.5" />
        <path d="M-17 9Q-6 17 13 13" stroke="#fa478e" strokeWidth="5.5" />
        <path d="M-14 10Q-11 12-6 12" stroke="#ffbec6" strokeWidth="1.8" />
        <ellipse
          cx="-16"
          cy="-8"
          rx="5.3"
          ry="4.8"
          fill="#ffcb75"
          stroke="#532144"
          strokeWidth="1.5"
        />
      </g>
    </g>
  )
}

function Wool() {
  const id = useId()
  const strands = '#' + id + '-cords'
  return (
    <g className="e-wool">
      <defs>
        <radialGradient id={id} cx=".34" cy=".21" r=".85">
          <stop stopColor="#ffbba9" />
          <stop offset=".18" stopColor="#ff669a" />
          <stop offset=".48" stopColor="#f32382" />
          <stop offset=".83" stopColor="#ad195e" />
          <stop offset="1" stopColor="#511342" />
        </radialGradient>
        <radialGradient id={id + '-sheen'} cx=".29" cy=".2" r=".85">
          <stop stopColor="#fff0c3" stopOpacity=".47" />
          <stop offset=".42" stopColor="#f73d7b" stopOpacity="0" />
          <stop offset=".81" stopColor="#5d0035" stopOpacity=".21" />
          <stop offset="1" stopColor="#2b1030" stopOpacity=".84" />
        </radialGradient>
        <g id={id + '-cords'}>
          <path d="M-27-21Q-27-6-18 3 M-21-27Q-23-13-14 0 M-15-31Q-17-18-10-5 M-9-33Q-11-20-6-10 M-3-34Q-4-23-1-15 M3-33 4-18 M9-32 9-23" />
          <path d="M-4-9Q16-33 24-24 M-10 7Q12-23 30-16 M-3 9Q18-18 32-9 M2 14Q18-11 33-3 M9 15Q23-3 33 3 M15 18Q24 4 32 9 M20 21 28 17" />
          <path d="M-34-5Q-28-3-19 4 M-34 1Q-26 6-21 10 M-32 9Q-11 31 17 28 M-28 16Q-9 31 8 33" />
          <path d="M-3-10Q-19-5-24 15 M5-16Q-14-6-19 20 M10-13Q-7-5-12 24 M11-6Q-3 2-6 26 M11 2Q3 13 1 27 M14 9Q7 18 8 28" />
        </g>
      </defs>
      <circle r="35" fill={`url(#${id})`} stroke="#481839" strokeWidth="2" />
      <g className="e-wind">
        <use href={strands} stroke="#790840" strokeWidth="5.4" opacity=".7" />
        <use href={strands} stroke="#ff4896" strokeWidth="4.2" y="-1.35" />
        <use href={strands} stroke="#ffb8b4" strokeWidth="1.45" y="-2" />
        <path
          d="M-33 2Q-11 21 26 20M-31-3Q-5 14 28 15M-30-9Q-6 7 31 9"
          stroke="#890f51"
          strokeWidth="6"
        />
        <path
          d="M-33 1Q-11 20 26 19M-31-4Q-5 13 28 14M-30-10Q-6 6 31 8"
          stroke="#ff4492"
          strokeWidth="4.6"
        />
        <path
          d="M-32 0Q-11 19 26 18M-31-5Q-5 12 28 13M-30-11Q-6 5 31 7"
          stroke="#ffadad"
          strokeWidth="1.4"
        />
      </g>
      <circle r="35" fill={`url(#${id}-sheen)`} />
      <path
        d="M-25-21Q-22-27-14-30M-10-31 -8-32"
        stroke="#ffe0c2"
        strokeWidth="1.8"
      />
    </g>
  )
}

export function YarnCart() {
  const id = useId()
  return (
    <g>
      <defs>
        <linearGradient id={id} x2=".12" y2="1">
          <stop stopColor="#ffcf80" />
          <stop offset=".2" stopColor="#d7783c" />
          <stop offset=".65" stopColor="#bc4c39" />
          <stop offset="1" stopColor="#6f2445" />
        </linearGradient>
        <g id={id + '-wheel'}>
          <circle r="11" fill="#461932" stroke="#261531" strokeWidth="2" />
          <circle r="8.5" stroke="#d77549" strokeWidth="3" />
          <path d="M-9 0H9M0-9V9" stroke="#db9156" strokeWidth="2.3" />
          <circle r="4" fill="#ffce67" stroke="#873743" strokeWidth="1.5" />
          <circle r="1.5" cx="-1" cy="-1" fill="#fff4c4" />
        </g>
      </defs>
      <g className="e-wagon">
        <ellipse cx="94" cy="117" rx="54" ry="8" fill="#170b22" opacity=".58" />
        <path d="M47 94H81M123 93H140" stroke="#331632" strokeWidth="7" />
        <path d="M47 93H81M123 92H140" stroke="#ffbb65" strokeWidth="3.5" />
        <path
          d="M64 98 54 79H132L125 98Z"
          fill="#602342"
          stroke="#160e25"
          strokeWidth="3"
        />
        <g transform="translate(94 67)">
          <Wool />
        </g>
        <path
          d="M54 86H134L126 104H61Z"
          fill={`url(#${id})`}
          stroke="#4b203a"
          strokeWidth="2.4"
        />
        <path d="M58 95H130" stroke="#863240" strokeWidth="1.4" />
        <path d="M54 87H134" stroke="#ffcf78" strokeWidth="3.5" />
        <path d="M54 90H134" stroke="#19685d" strokeWidth="3.8" />
        <path
          d="M59 90H132"
          stroke="#ffdf89"
          strokeWidth="1.5"
          strokeDasharray=".6 5"
        />
        <path
          d="M88 99 94 93 100 99 94 105Z"
          fill="#b83c4d"
          stroke="#ffd887"
          strokeWidth="1.9"
        />
        <circle cx="94" cy="99" r="1.8" fill="#ffe299" />
        {[71, 116].map((x) => (
          <g key={x} transform={`translate(${x} 107)`}>
            <use className="e-cart-wheel" href={'#' + id + '-wheel'} />
          </g>
        ))}
      </g>
      <g className="e-feed">
        <path d="M0 80C33 68 56 22 88 34" stroke="#600f45" strokeWidth="5.4" />
        <path d="M0 80C33 68 56 22 88 34" stroke="#ff349c" strokeWidth="3.6" />
        <path d="M0 79C33 67 56 21 88 33" stroke="#ffc1c9" strokeWidth="1.1" />
      </g>
      <Apprentice />
    </g>
  )
}
