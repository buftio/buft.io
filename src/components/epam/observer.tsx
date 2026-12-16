import { useId } from 'react'

export function Observer() {
  const id = useId()
  return (
    <svg viewBox="-55 -55 110 110" aria-hidden>
      <defs>
        <radialGradient id={id} cx="35%" cy="24%" r="78%">
          <stop stopColor="#d3a8ff" />
          <stop offset=".34" stopColor="#9971dc" />
          <stop offset=".78" stopColor="#5d3cab" />
          <stop offset="1" stopColor="#2a174e" />
        </radialGradient>
      </defs>
      <g className="e-sight" stroke="#ffdf94" fill="none" strokeLinecap="round">
        <circle
          r="42"
          strokeWidth="1.4"
          strokeDasharray="54 12"
          transform="rotate(8)"
        />
        <path d="M-51 0h17m68 0h17M0 -51v17m0 68v17" strokeWidth="2.5" />
      </g>
      <ellipse cx="0" cy="22" rx="22" ry="5" fill="#271332" opacity=".54" />
      <g fill="#382358">
        <ellipse cx="-10" cy="21" rx="6" ry="3.7" />
        <ellipse cx="10" cy="21" rx="6" ry="3.7" />
      </g>
      <g className="e-peeper">
        <circle
          r="23"
          fill={`url(#${id})`}
          stroke="#422461"
          strokeWidth="1.2"
        />
        <path
          d="M-13 -20 Q-3 -25 6 -21 L-6 -32 Q-12 -26 -13 -20"
          fill="#ffcf57"
          stroke="#9a521b"
        />
        <path
          d="M-11 -22 Q-8 -29 -6 -30"
          fill="none"
          stroke="#fffdd1"
          strokeWidth="2"
        />
        <circle cx="-6" cy="-32" r="4" fill="#94ffe6" />
        <g className="e-peek">
          {[-8, 8].map((x) => (
            <g key={x} transform={`translate(${x} 6)`}>
              <ellipse rx="7.8" ry="8.4" fill="#fffdf3" />
              <circle cx="1" cy="-1" r="4.8" fill="#191331" />
              <circle cx="2" cy="-3" r="1.7" fill="white" />
            </g>
          ))}
        </g>
        <path
          d="M-2 15 Q1 18 4 15"
          fill="none"
          stroke="#210e28"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
