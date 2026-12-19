import { type RefObject } from 'react'
import { useVisibleMotion } from '../../components/use-visible-motion'

export function DeskAir({
  air,
  hour,
  lit,
}: {
  air: RefObject<HTMLDivElement | null>
  hour: number
  lit: boolean
}) {
  useVisibleMotion(air, lit || hour < 3)
  return (
    <div className="hiring-air" ref={air} aria-hidden="true">
      {hour < 3 && (
        <svg
          className="hiring-steam"
          viewBox="-32 0 64 88"
          fill="none"
          stroke="#fff6de"
          style={{ opacity: 0.72 - hour * 0.2 }}
        >
          <path
            d="M-9 0c-22 22 24 22 4 44s18 22 -4 44c-22 22 24 22 4 44s18 22 -4 44"
            strokeWidth="3.4"
          />
          <path
            d="M0 0c14 19 -20 30 0 46s-14 23 0 42c14 19 -20 30 0 46s-14 23 0 42"
            strokeWidth="2.7"
          />
          <path
            d="M8 0c-12 23 22 25 1 43s11 22 -1 45c-12 23 22 25 1 43s11 22 -1 45"
            strokeWidth="1.9"
          />
        </svg>
      )}
      {lit && (
        <svg className="hiring-dust" viewBox="0 0 100 65" fill="#fff4b7">
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {Array.from({ length: 6 }, (_, j) => (
                <circle
                  key={j}
                  cx={14 + ((j * 43 + i * 17) % 72)}
                  cy={10 + ((j * 29 + i * 5) % 42)}
                  r={0.55 + ((i + j) % 3) * 0.19}
                />
              ))}
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}
