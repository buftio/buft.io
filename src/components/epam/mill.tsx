import { useId, useMemo, useSyncExternalStore } from 'react'
import { COLS, colorsFor, initialDesign, ROWS } from '../marketdata/design'
import { swatch } from '../paths/weave'

const stay = () => () => {}

function RoofRug() {
  const sample = useMemo(
    () => (typeof window === 'undefined' ? null : swatch()),
    [],
  )
  const design = useSyncExternalStore(
    stay,
    () => sample ?? initialDesign,
    () => initialDesign,
  )
  const colors = colorsFor(design)
  const knots = colors.map(() => '')
  design.pixels.forEach((color, i) => {
    knots[color] += `M${i % COLS} ${Math.floor(i / COLS)}h1v1h-1Z`
  })
  return (
    <g transform="matrix(2.26 -1.42 -.80 1.52 189 28)">
      <rect
        x="-1.4"
        y="-1.4"
        width={COLS + 2.8}
        height={ROWS + 2.8}
        fill={colors[1]}
        stroke="#ffdda3"
        strokeWidth=".6"
      />
      <rect
        x="-.7"
        y="-.7"
        width={COLS + 1.4}
        height={ROWS + 1.4}
        fill={colors[0]}
        stroke={colors[2]}
        strokeWidth=".5"
      />
      {knots.map(
        (d, i) =>
          d && (
            <path
              key={colors[i]}
              d={d}
              fill={colors[i]}
              stroke={colors[i]}
              strokeWidth=".12"
            />
          ),
      )}
    </g>
  )
}

export function Mill() {
  const id = useId()
  const roof = '#' + id + '-roof'
  const lamp = '#' + id + '-lamp'
  const glow = `url(#${id}-glow)`
  return (
    <g>
      <defs>
        <linearGradient id={id + '-tile'} x1="0" y1="0" x2=".5" y2="1">
          <stop stopColor="#ffd77a" />
          <stop offset=".34" stopColor="#f8863c" />
          <stop offset="1" stopColor="#b22438" />
        </linearGradient>
        <linearGradient id={id + '-step'} x2=".4" y2="1">
          <stop stopColor="#ffdda0" />
          <stop offset=".34" stopColor="#e4915b" />
          <stop offset="1" stopColor="#89334a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + '-inside'} x2="0" y2="1">
          <stop stopColor="#251333" />
          <stop offset=".64" stopColor="#823749" />
          <stop offset="1" stopColor="#ff9b45" />
        </linearGradient>
        <radialGradient id={id + '-glow'}>
          <stop stopColor="#ffe88a" />
          <stop offset=".2" stopColor="#ffa319" stopOpacity=".8" />
          <stop offset="1" stopColor="#ff7243" stopOpacity="0" />
        </radialGradient>
        <g id={id + '-roof'}>
          <path
            d="M0 0 32-21 46-46V-5L32 0Z"
            fill="#85203a"
            stroke="#431633"
            strokeWidth="2"
          />
          <path d="M32 -19 46-45V-6L32 0Z" fill="#bd5746" />
          <path d="M35 -17 43-32V-11L35 -4Z" fill="#ffbd64" />
          <path d="M39 -27V-5" stroke="#923640" strokeWidth="2" />
          <path
            d="M0 0 14-27 46-47 32-21Z"
            fill={`url(#${id}-tile)`}
            stroke="#7b2739"
            strokeWidth="1.6"
          />
          <path
            d="M4-7 35-27M7-13 39-34M11-20 42-40M0 0 32-21"
            stroke="#ffbf6a"
            strokeWidth="1.3"
            opacity=".86"
          />
          <path d="M14-27 46-47" stroke="#ffe199" strokeWidth="2" />
          <path d="M32-21 46-47" stroke="#9c2937" strokeWidth="3" />
          <path
            d="M24-11 28-7 24-3 20-7Z"
            fill="#f5764d"
            stroke="#ffd681"
            strokeWidth="1.7"
          />
        </g>
        <g id={id + '-lamp'}>
          <circle r="24" fill={glow} opacity=".76" />
          <path d="M0-13V7" stroke="#622e3d" strokeWidth="2" />
          <ellipse rx="4" ry="5.7" fill="#ffbd45" stroke="#ffd875" />
          <ellipse rx="2.6" ry="4.6" fill="#fffbdc" />
          <path d="M-4-4Q0-12 4-4Z" fill="#67323c" />
        </g>
      </defs>
      <ellipse cx="185" cy="99" rx="70" ry="10" fill="#110a22" opacity=".6" />
      <ellipse cx="193" cy="71" rx="102" ry="89" fill={glow} opacity=".31" />
      <path
        d="M141 102V56L158 42H249V86L235 102Z"
        fill="#693142"
        stroke="#28122b"
        strokeWidth="3"
      />
      <path d="M232 97 248 84V52L232 57Z" fill="#b55541" />
      <path
        d="M235 66 246 60V79L235 87Z"
        fill="#ffdf84"
        stroke="#612838"
        strokeWidth="3"
      />
      <path d="M240 62V84" stroke="#a4423a" strokeWidth="2" />
      <path d="M144 62H232V98H144Z" fill={`url(#${id}-inside)`} />
      <path d="M146 70H228M146 85H228" stroke="#ffb469" strokeWidth="2" />
      <path
        d="M161 78H213"
        stroke="#ffde93"
        strokeWidth="13"
        strokeLinecap="butt"
        strokeDasharray="1.3 3"
        opacity=".86"
      />
      <path d="M183 78H194" stroke="#ef4389" strokeWidth="6" />
      <path
        d="M137 95H236V103H137Z"
        fill="#884049"
        stroke="#49223b"
        strokeWidth="2"
      />
      <path d="M139 95H235" stroke="#ffd083" strokeWidth="4" />
      <path d="M166 93H222L96 132H3Z" fill={`url(#${id}-step)`} opacity=".78" />
      <path
        d="M179 97 101 119"
        stroke="#ffe79f"
        strokeWidth="1.8"
        strokeDasharray="5 5"
        opacity=".69"
      />
      {[143, 232].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect
            x="-4.6"
            y="59"
            width="9.2"
            height="39"
            rx="1"
            fill="#bb5c43"
            stroke="#552435"
            strokeWidth="1.7"
          />
          <path d="M-2 62V92" stroke="#ffb860" strokeWidth="1.6" />
          <path d="M-6 68H6" stroke="#ffdf85" strokeWidth="3" />
          <path d="M-6 97H6" stroke="#17746a" strokeWidth="10" />
        </g>
      ))}
      <g className="e-bay-lamps">
        <use href={lamp} x="153" y="76" />
        <use href={lamp} x="222" y="76" />
      </g>
      <path
        d="M138 54H236V65H138Z"
        fill="#1b695f"
        stroke="#562138"
        strokeWidth="3"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d="M0-4 4 0 0 4-4 0Z"
          transform={`translate(${146 + 10.3 * i} 60)`}
          fill={i % 2 ? '#c74b48' : '#ffd692'}
          stroke="#ffdb91"
          strokeWidth="1.1"
        />
      ))}
      <use href={roof} x="139" y="55" />
      <use href={roof} x="171" y="55" />
      <RoofRug />
      <use href={roof} x="203" y="55" />
      <path d="M138 55H235" stroke="#ffe39c" strokeWidth="2.6" />
      <g transform="translate(232 12)">
        <path
          d="M-5 16V0H5V11Z"
          fill="#8c2838"
          stroke="#67203a"
          strokeWidth="2"
        />
        <path d="M-5 6H5" stroke="#ffe4aa" strokeWidth="3" />
        <ellipse
          rx="7.5"
          ry="3.4"
          fill="#482039"
          stroke="#e5514a"
          strokeWidth="2.7"
        />
        <g className="e-mill-steam" fill="#fff1d2">
          <circle cy="-6" r="3.6" opacity=".79" />
          <circle cx="4" cy="-11" r="5.3" opacity=".47" />
          <circle cx="11" cy="-16" r="6.8" opacity=".19" />
        </g>
      </g>
    </g>
  )
}
