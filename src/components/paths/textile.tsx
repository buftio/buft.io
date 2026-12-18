import { useEffect, useState } from 'react'
import { colorsFor, initialDesign, COLS, ROWS } from '../marketdata/design'
import { swatch } from './weave'

export function Textile() {
  const [design, show] = useState(initialDesign)
  useEffect(() => {
    const refresh = () => show(swatch() ?? initialDesign)
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('buft:order', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('buft:order', refresh)
    }
  }, [])
  // Make one path per dye, rather than a DOM node for each stitch.
  const paths = ['', '', '', '']
  design.pixels.forEach((color, i) => {
    paths[color] += 'M' + (i % COLS) + ' ' + Math.floor(i / COLS) + 'h1v1h-1z'
  })
  const colors = colorsFor(design)
  return (
    <g transform={`scale(2.22) translate(${-COLS / 2} ${-ROWS / 2})`}>
      <rect
        x="-1"
        y="-1"
        width={COLS + 2}
        height={ROWS + 2}
        fill={colors[0]}
        stroke={colors[3]}
      />
      <g shapeRendering="crispEdges">
        {paths.map((d, i) => (
          <path key={i} d={d} fill={colors[i]} />
        ))}
      </g>
      <path
        d="M-1 15h11"
        strokeDasharray=".45 .29"
        stroke={colors[3]}
        strokeWidth="1.25"
      />
    </g>
  )
}
