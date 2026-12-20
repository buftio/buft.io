import { COLS, ROWS, colorsFor } from '@/carpet/design'
import { net, shuttle, woven } from '../../story/mill'

const pigments = colorsFor(net)
const width = COLS * 14
const height = ROWS * 14
const bands = [
  ['upper', 0, 4],
  ['middle', 4, 9],
  ['lower', 9, ROWS],
] as const

type Props = {
  top?: number
  bottom?: number
  move?: { part: string; step: number }
  miss?: string
  hole?: number
  hook?: number
  slipped?: boolean
}

export function Weft({
  top = 0,
  bottom = 0,
  move,
  miss,
  hole = -1,
  hook = -1,
  slipped,
}: Props) {
  const design = woven(top, bottom)
  return (
    <svg
      className="mv-weft"
      viewBox={`-14 -20 ${width + 28} ${height + 40}`}
      role="img"
      aria-label={
        hole < 0
          ? 'A double diamond in gold, blue and cream'
          : 'A loose strand of gold reaches the gap from the ' +
            (shuttle[hole].left ? 'left' : 'right')
      }
    >
      <defs>
        <pattern
          id="mv-selvedge"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#233b59" d="M5 1 9 5 5 9 1 5Z" />
          <circle cx="5" cy="5" r="1.5" fill="#fff2c6" />
        </pattern>
        <pattern
          id="mv-silk"
          width="2"
          height="3"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 .6h2" stroke="#ffedc8" strokeOpacity=".2" />
          <path d="M1 1v2" stroke="#602339" strokeOpacity=".19" />
        </pattern>
        <pattern
          id="mv-knot"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M7 4 10 7 7 10 4 7Z"
            stroke="#fff3cd"
            strokeOpacity=".45"
            strokeWidth=".7"
            fill="none"
          />
        </pattern>
      </defs>
      {[-1, 1].map((d) => (
        <path
          key={d}
          d={`M-8 ${d < 0 ? -15 : height + 15}h142`}
          stroke="#ffebc1"
          strokeWidth="10"
          strokeDasharray="2.7 1.4"
        />
      ))}
      <rect
        x="-12"
        y="-12"
        width={width + 24}
        height={height + 24}
        fill="#ecac55"
        stroke="#742137"
        strokeWidth="2"
        rx="2"
      />
      <rect
        x="-10"
        y="-10"
        width={width + 20}
        height={height + 20}
        fill="url(#mv-selvedge)"
      />
      <rect
        x="-2"
        y="-2"
        width={width + 4}
        height={height + 4}
        fill="#6e2939"
        stroke="#fff1b9"
      />
      {bands.map(([band, start, end], i) => (
        <svg
          key={band}
          y={start * 14}
          width={width}
          height={(end - start) * 14}
          overflow="hidden"
        >
          <g
            key={[top, 0, bottom][i]}
            data-slide={
              move?.part === ['top', '', 'bottom'][i] ? move.step : undefined
            }
          >
            {Array.from({ length: (end - start) * (COLS + 2) }, (_, j) => {
              const col = (j % (COLS + 2)) - 1
              const row = Math.floor(j / (COLS + 2))
              const v =
                design.pixels[(row + start) * COLS + ((col + COLS) % COLS)]
              return (
                <rect
                  key={j}
                  x={col * 14}
                  y={row * 14}
                  width="14.2"
                  height="14.2"
                  fill={pigments[v]}
                />
              )
            })}
          </g>
        </svg>
      ))}
      <rect width={width} height={height} fill="url(#mv-silk)" />
      <rect width={width} height={height} fill="url(#mv-knot)" />
      {hole < 0 &&
        ['upper', 'lower'].map((edge, i) => (
          <path
            key={edge}
            d={`M-5 ${i ? 126 : 56}h136`}
            stroke={miss === edge ? '#ff8abc' : '#ffedc9'}
            strokeWidth={miss === edge ? 4 : 1.6}
            strokeDasharray="3 2"
          />
        ))}
      {hole > 0 &&
        shuttle.slice(0, hole).map(({ row, left }) => (
          <g
            key={row}
            transform={`translate(63 ${row * 14 + 7}) scale(${left ? 1 : -1} 1)`}
          >
            <g className="mv-caught">
              <path
                d="M-12 0Q-5 -4 2 1"
                stroke="#ffdc73"
                strokeWidth="3.2"
                fill="none"
              />
              <path
                d="M2 -10V3A5 5 0 1 1 -8 3V-2"
                fill="none"
                stroke="#ff93bc"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </g>
          </g>
        ))}
      {hole >= 0 && (
        <g key={hole} transform={`translate(63 ${shuttle[hole].row * 14 + 7})`}>
          <circle r="13" fill="#38172e" stroke="#ffd184" strokeWidth="2" />
          <g transform={shuttle[hole].left ? undefined : 'scale(-1 1)'}>
            <path
              className="mv-loose"
              d="M-36 0Q-19 -10 -6 3"
              stroke="#ffe07a"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </g>
          {hook >= 0 && (
            <g transform={hook === 2 ? 'scale(-1 1)' : undefined}>
              <path
                key={hook}
                className="mv-hook"
                data-slipped={slipped}
                d={hook === 1 ? 'M0 -17V13' : 'M1 -17V4A5 5 0 1 1 -9 4V-3'}
                stroke="#ff87c4"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}
        </g>
      )}
    </svg>
  )
}
