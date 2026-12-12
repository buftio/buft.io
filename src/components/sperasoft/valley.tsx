import { memo } from 'react'

const clouds = [
  [-8, 11, 1],
  [36, 5, 0.74],
  [82, 7, 0.65],
  [61, 14, 0.39],
]
const ridges = [
  'M0 18 8 13 16 17 26 8 33 14 37 12 49 21 61 16 68 19 82 11 100 16V42H0Z',
  'M0 21 11 19 24 23 38 15 42 17 45 16 55 22 67 19 76 21 92 14 100 19V41H0Z',
  'M0 21 7 23 13 21 20 23 32 27 41 24 58 28 70 24 83 25 100 21V41H0Z',
  'M0 29Q17 23 33 32Q51 34 68 29T100 31V41H0Z',
]

export const Valley = memo(function Valley() {
  return (
    <svg
      className="spera-valley"
      viewBox="0 0 100 42"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spera-sky" x2="0" y2="1">
          <stop stopColor="#bc7a79" />
          <stop offset=".53" stopColor="#ffcb8d" />
          <stop offset="1" stopColor="#f59865" />
        </linearGradient>
        <radialGradient id="spera-sun">
          <stop stopColor="#fffde5" />
          <stop offset=".37" stopColor="#fff6b6" />
          <stop offset=".38" stopColor="#fff5ae" stopOpacity=".56" />
          <stop offset=".72" stopColor="#fff2af" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0H100V42H0Z" fill="url(#spera-sky)" />
      <circle cx="55" cy="11" r="15" fill="url(#spera-sun)" />
      {clouds.map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path
            fill="#ffdab0"
            opacity=".62"
            d="M0 0Q1-2 4-1Q6-5 9-3Q14-10 19-3Q23-4 24-1Q28-1 29 0Z"
          />
        </g>
      ))}
      {ridges.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={['#bb7370', '#984f60', '#69455b', '#35374f'][i]}
        />
      ))}
      <path
        d="m20 13.4 6-5.4 5 4.3-4-1-1 2-1.6-2zM34 17.3l4-2.3 3 1.5-2.5-.3-.8 1.1-1-1z"
        fill="#ffeacc"
      />
      {Array.from({ length: 63 }, (_, i) => {
        const x = i * 1.67
        const y = 28 + Math.sin(i * 0.16 - 1) * 2.5 + Math.cos(i * 2.4) * 0.91
        return (
          <path
            key={i}
            transform={`translate(${x} ${y})`}
            fill="#35374f"
            d="M-1.6 9 0 0 1.6 9Z"
          />
        )
      })}
    </svg>
  )
})
