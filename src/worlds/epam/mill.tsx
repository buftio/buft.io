import { Miniature } from '../../components/paths/miniature'
import { useMemo, useSyncExternalStore } from 'react'
import {
  COLS,
  colorsFor,
  initialDesign,
  ROWS,
} from '../../components/marketdata/design'
import { swatch } from '../../components/paths/weave'

const stay = () => () => {}

function Weave() {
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
    <g transform="matrix(2.54 .213 0 2.56 172.28 73.68)">
      <g className="e-mill-curtain">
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
    </g>
  )
}

export function Mill() {
  return (
    <>
      <ellipse cx="191" cy="115" rx="64" ry="11" fill="#21132b" opacity=".62" />
      <path
        d="M88 117L180 99M104 122L191 105"
        stroke="#bf7847"
        strokeWidth="2"
      />
      <g transform="translate(165 8)">
        <g className="e-mill-steam">
          <circle fill="#ead9c4" cy="-2" r="3.76" opacity=".52" />
          <circle fill="#ecd5ce" cy="-7" cx="-4" r="5.34" opacity=".28" />
        </g>
      </g>
      <g className="e-bay-lamps">
        <Miniature name="mill" x={128} y={0} size={128} />
      </g>
      <Weave />
    </>
  )
}
