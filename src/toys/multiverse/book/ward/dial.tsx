import { candidates } from '@/lib/fragments'
import { sampleAngle, shape, specimen } from '../../story/ward'

function Piece({ id, cut = false }: { id: number; cut?: boolean }) {
  return (
    <>
      {shape(id, 0).map(([x, z]) => (
        <g key={x + ',' + z} transform={`translate(${x} ${z})`}>
          <rect x="-.455" y="-.455" width=".91" height=".91" rx=".17" />
          {cut && (
            <>
              <path
                d="M-.34 .23V-.19Q-.34-.34-.18-.34H.24"
                fill="none"
                stroke="#fff"
                opacity=".55"
                strokeWidth=".052"
              />
              <path
                d="M.34-.21V.19Q.34.34.18.34H-.24"
                fill="none"
                stroke="#22102f"
                opacity=".38"
                strokeWidth=".08"
              />
            </>
          )}
        </g>
      ))}
    </>
  )
}

function Pivot() {
  return (
    <g stroke="none">
      <circle r=".201" fill="#26152e" />
      <circle r=".154" fill="#ffd068" />
      <circle cx="-.037" cy="-.052" r=".063" fill="#fffbd8" />
    </g>
  )
}

export function Sample({ id }: { id: number }) {
  const cells = candidates[id].cells
  const x = cells.map((p) => p[0]),
    y = cells.map((p) => p[1])
  return (
    <svg aria-hidden="true" viewBox="-2.4 -1.89 4.8 3.78">
      <g
        transform={`translate(${-(Math.max(...x) + Math.min(...x)) / 2} ${-(Math.max(...y) + Math.min(...y)) / 2})`}
        stroke="#401f3b"
        strokeWidth=".058"
        fill={candidates[id].color}
      >
        <Piece id={id} cut />
        <Pivot />
      </g>
    </svg>
  )
}

export function Dial({
  n,
  id,
  turns,
  good,
  miss,
}: {
  n: number
  id: number
  turns: number
  good: boolean
  miss: boolean
}) {
  return (
    <svg
      viewBox="-4 -3.7 8 7.4"
      className="mv-shadow"
      aria-label="Gold outline and rotating shadow"
    >
      <g fill="none" stroke="#fcce87">
        <circle r="3.53" strokeWidth=".034" opacity=".52" />
        {[1, 2, 3].map((r) => (
          <circle key={r} r={r} strokeWidth=".018" opacity=".29" />
        ))}
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 5})`}
            d={i % 6 ? 'M0 -3.44v.09' : 'M0 -3.44v.31'}
            strokeWidth={i % 6 ? '.023' : '.051'}
            opacity={i % 6 ? '.49' : '1'}
          />
        ))}
      </g>
      <g fill="#ffba464d" stroke="#ffd269" strokeWidth=".082">
        <Piece id={candidates.indexOf(specimen(n))} />
      </g>
      {id >= 0 && (
        <g
          key={id}
          className="mv-fragment"
          style={{ transform: `rotate(${sampleAngle(n, turns)}deg)` }}
        >
          <g
            fill={good ? '#85ffdd' : '#140f24'}
            stroke={good ? '#efffc4' : candidates[id].color}
            strokeWidth=".069"
            className={good ? 'mv-fit' : miss ? 'mv-miss' : undefined}
          >
            <Piece id={id} cut={good} />
          </g>
        </g>
      )}
      <Pivot />
    </svg>
  )
}
