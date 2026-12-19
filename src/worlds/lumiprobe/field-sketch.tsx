import { useState } from 'react'
import { readDiscovery } from '../quantori/notebook'

export function FieldSketch() {
  const [pencil] = useState(readDiscovery)
  if (!pencil) return null
  return (
    <svg
      className="lumi-sketch"
      viewBox="0 0 130 52"
      aria-label="Sketch of your three matching Quantori fragments"
    >
      <path
        d="M3 43Q50 49 124 39M74 47l44 -5"
        stroke="#7e5b43"
        opacity=".55"
        fill="none"
      />
      {pencil.map(({ cells, color, name }, index) => {
        const xs = cells.map(([x]) => x),
          ys = cells.map(([, y]) => y)
        const cx = (Math.max(...xs) + Math.min(...xs)) / 2,
          cy = (Math.max(...ys) + Math.min(...ys)) / 2
        return (
          <g
            key={name}
            transform={`translate(${22 + index * 42} ${24 - index}) rotate(${index * 7 - 8})`}
            stroke="#553c3c"
            strokeWidth="1.5"
          >
            {cells.map(([x, y], i) =>
              cells
                .slice(0, i)
                .map(([a, b], j) =>
                  Math.abs(a - x) + Math.abs(b - y) === 1 ? (
                    <path
                      key={i + '-' + j}
                      d={`M${(x - cx) * 10} ${(cy - y) * 10} l${(a - x) * 10} ${(y - b) * 10}`}
                      strokeWidth="3"
                    />
                  ) : null,
                ),
            )}
            {cells.map(([x, y], i) => (
              <ellipse
                key={i}
                cx={(x - cx) * 10}
                cy={(cy - y) * 10}
                rx="4.3"
                ry={4 + (i % 2) * 0.5}
                fill={color}
              />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
